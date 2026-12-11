import { Select } from "@codeui/solid";

export default function SelectDisabledDemo() {
	return (
		<Select
			label="Font"
			options={["JetBrains Mono", "Fira Code"]}
			defaultValue="JetBrains Mono"
			disabled
		/>
	);
}
