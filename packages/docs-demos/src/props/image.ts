import type { ImageProps } from "@codeui/solid/image";
import type { PropNotes } from "./notes";

export type Image = Pick<ImageProps, "fallbackDelay" | "onLoadingStatusChange">;

export const notes = {
	Image: {
		fallbackDelay: {
			description: "Wait before showing the fallback, in milliseconds.",
		},
		onLoadingStatusChange: {
			description: "Called when image loading status changes.",
		},
	},
} satisfies PropNotes;
