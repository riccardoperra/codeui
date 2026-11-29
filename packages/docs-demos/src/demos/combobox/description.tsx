import { Combobox } from "@codeui/solid";

export default function ComboboxDescriptionDemo() {
	return (
		<Combobox
			label="Language"
			description="Sets the syntax highlighting of the snippet."
			options={["TypeScript", "Rust", "Python"]}
			defaultValue="TypeScript"
		/>
	);
}
