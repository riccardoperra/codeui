import type { DropdownPickerContentProps, PopoverProps } from "@codeui/solid";
import type { PropNotes } from "./notes";

export type DropdownPickerRoot = Pick<
	PopoverProps,
	"open" | "defaultOpen" | "onOpenChange" | "placement" | "gutter"
>;
type Option = { code: string; name: string; disabled?: boolean };
export type DropdownPickerContent = DropdownPickerContentProps<Option>;

export const notes = {
	DropdownPickerRoot: {
		open: { description: "Whether the popover is open when controlled." },
		defaultOpen: {
			default: "false",
			description: "Initial visibility when uncontrolled.",
		},
		onOpenChange: { description: "Called when the popover opens or closes." },
		placement: {
			default: '"bottom-start"',
			description: "Side and alignment relative to the trigger.",
		},
		gutter: {
			default: "6",
			description: "Gap between the trigger and the popover in pixels.",
		},
	},
	DropdownPickerContent: {
		title: { description: "Accessible name for the popover, search field and listbox." },
		options: { type: "readonly T[]", description: "Choices to display and filter." },
		value: {
			type: "T | null",
			description: "Selected option. Pass null for no selection.",
		},
		onChange: { type: "(option: T) => void", description: "Receives the chosen option." },
		optionValue: {
			type: "keyof T | ((option: T) => string | number)",
			description: "Unique key used to compare options.",
		},
		optionTextValue: {
			type: "keyof T | ((option: T) => string)",
			description: "Searchable text and default label.",
		},
		optionDisabled: {
			type: "keyof T | ((option: T) => boolean)",
			description: "Identifies options that cannot be selected.",
		},
		renderOption: {
			type: "(option: T) => JSX.Element",
			description: "Renders the row contents. The picker adds the checkmark.",
		},
		mount: {
			default: "document.body",
			description: "Portal destination for the popover.",
		},
		"data-cui-density": {
			description: "Overrides the density inherited from the portal target.",
		},
		class: { description: "Class applied to the popover panel." },
		children: {
			description: "Search field, listbox and optional empty message and footer.",
		},
	},
} satisfies PropNotes;
