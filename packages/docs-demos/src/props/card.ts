import type { CardProps } from "@codeui/solid/card";
import type { PropNotes } from "./notes";

export type Card = Pick<CardProps, "title" | "description" | "headerAction" | "footer">;
export type CardBehavior = Pick<CardProps, "children">;

export const notes = {
	Card: {
		title: {
			description: "Heading displayed above the card content.",
		},
		description: {
			description: "Supporting copy below the card title.",
		},
		headerAction: {
			description: "Content next to the card heading.",
		},
		footer: {
			description: "Content below the card body.",
		},
	},
	CardBehavior: {
		children: {
			description: "Main card content.",
		},
	},
} satisfies PropNotes;
