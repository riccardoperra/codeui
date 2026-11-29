import { Listbox } from "@codeui/solid";

const languages = ["TypeScript", "Rust", "Python", "Go"];

export default function ListboxDemo() {
	return (
		<Listbox
			aria-label="Language"
			options={languages}
			defaultValue={["TypeScript"]}
			selectionMode="single"
			size="sm"
			bordered
		/>
	);
}
