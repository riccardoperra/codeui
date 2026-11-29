import { Combobox } from "@codeui/solid";

export default function ComboboxDisabledDemo() {
	return (
		<Combobox
			label="Language"
			options={["TypeScript", "Rust", "Python"]}
			defaultValue="TypeScript"
			disabled
		/>
	);
}
