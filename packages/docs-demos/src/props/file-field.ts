import type { FileFieldProps } from "@codeui/solid/file-field";
import type { PropNotes } from "./notes";

export type FileField = Pick<
	FileFieldProps,
	"label" | "description" | "errorMessage" | "prompt" | "classes"
>;
export type FileFieldBehavior = Pick<
	FileFieldProps,
	| "accept"
	| "multiple"
	| "maxFiles"
	| "minFileSize"
	| "maxFileSize"
	| "allowDragAndDrop"
	| "validate"
	| "onFileChange"
	| "onFileReject"
	| "onFileAccept"
	| "name"
	| "required"
	| "disabled"
	| "readOnly"
	| "validationState"
>;

export const notes = {
	FileField: {
		label: {
			description: "Visible label for the control.",
		},
		description: {
			description: "Supplementary text for the field.",
		},
		errorMessage: {
			description: "Message shown for an invalid field.",
		},
		prompt: {
			description: "Text displayed in the dropzone.",
		},
		classes: {
			description: "Class overrides by part. See Anatomy for the ready layout.",
		},
	},
	FileFieldBehavior: {
		accept: {
			description: "Accepted MIME types or file extensions.",
		},
		multiple: {
			description: "Allows more than one selection.",
		},
		maxFiles: {
			description: "Maximum number of accepted files.",
		},
		minFileSize: {
			description: "Minimum size per file, in bytes.",
		},
		maxFileSize: {
			description: "Maximum size per file, in bytes.",
		},
		allowDragAndDrop: {
			description: "Enables the drop target.",
		},
		validate: {
			description: "Custom validation for a candidate file.",
		},
		onFileChange: {
			description: "Reports the current accepted files and rejections.",
		},
		onFileReject: {
			description: "Receives the rejected files and their errors.",
		},
		onFileAccept: {
			description: "Receives the accepted files.",
		},
		name: {
			description: "Field name in form submission.",
		},
		required: {
			description: "Marks the field as required.",
		},
		disabled: {
			description: "Disables interaction with the control.",
		},
		readOnly: {
			description: "Keeps the current value and prevents edits.",
		},
		validationState: {
			description: 'Set to "invalid" to reflect an error.',
		},
	},
} satisfies PropNotes;
