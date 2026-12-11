import { Select } from "@codeui/solid";

export default function SelectReadOnlyDemo() {
	return (
		<Select
			label="Workspace theme"
			description="Set by the workspace owner."
			options={["Dracula", "One Dark", "Night Owl"]}
			defaultValue="Dracula"
			readOnly
		/>
	);
}
