import type { SearchProps } from "@codeui/solid/search";
import type { PropNotes } from "./notes";

export type Search = Pick<
	SearchProps<string>,
	| "label"
	| "description"
	| "errorMessage"
	| "placeholder"
	| "size"
	| "classes"
	| "options"
	| "noResult"
	| "itemComponent"
>;
export type SearchBehavior = Pick<
	SearchProps<string>,
	| "optionValue"
	| "optionTextValue"
	| "onInputChange"
	| "value"
	| "onChange"
	| "debounceOptionsMillisecond"
	| "triggerMode"
>;

export const notes = {
	Search: {
		label: {
			description: "Visible label for the control.",
		},
		description: {
			description: "Supplementary text for the field.",
		},
		errorMessage: {
			description: "Message shown for an invalid field.",
		},
		placeholder: {
			description: "Text shown when the field is empty.",
		},
		size: {
			description: "Control height and typography.",
		},
		classes: {
			description: "Class overrides by part. See Anatomy for the ready layout.",
		},
		options: {
			description: "Current suggestions. Update them when the query changes.",
			type: "Option[]",
		},
		noResult: {
			description: "Content for an empty result list.",
		},
		itemComponent: {
			description: "Renders one suggestion in the list.",
			type: "ComboboxItemRenderer<Option>",
		},
	},
	SearchBehavior: {
		optionValue: {
			description: "Key or function that returns an option identifier.",
		},
		optionTextValue: {
			description: "Key or function that returns searchable option text.",
		},
		onInputChange: {
			description: "Called with the search text.",
		},
		value: {
			description: "Current value in controlled mode.",
		},
		onChange: {
			description: "Called when the value changes.",
		},
		debounceOptionsMillisecond: {
			description: "Delay before the options update, in milliseconds.",
		},
		triggerMode: {
			description: "Determines when typing or focusing opens results.",
		},
	},
} satisfies PropNotes;
