import { TextArea } from "@codeui/solid";

export default function TextAreaAutoResize() {
	return (
		<div style={{ width: "360px" }}>
			<TextArea
				label="Caption"
				description="Grows with the text. Enter submits the form, Shift+Enter adds a line."
				placeholder="Describe the snippet"
				options={{ autoResize: true, submitOnEnter: true }}
			/>
		</div>
	);
}
