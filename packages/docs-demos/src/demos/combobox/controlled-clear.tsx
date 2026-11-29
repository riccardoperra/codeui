import { createSignal } from "solid-js";
import { Combobox } from "@codeui/solid";

const languages = ["TypeScript", "JavaScript", "Rust", "Python", "Go"];

export default function ComboboxControlledClearDemo() {
	const [language, setLanguage] = createSignal<string | null>("Rust");
	return (
		<>
			<Combobox
				label="Language"
				placeholder="Search languages"
				options={languages}
				value={language()}
				onChange={setLanguage}
			/>
			<p>Selected: {language() ?? "none"}</p>
		</>
	);
}
