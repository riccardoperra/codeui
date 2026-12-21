import { createSignal } from "solid-js";
import { Button, DropdownPicker } from "@codeui/solid";

const languages = ["English", "French", "German", "Italian", "Japanese", "Spanish"];

export default function LanguagePicker() {
	const [language, setLanguage] = createSignal(languages[0]);

	return (
		<DropdownPicker.Root>
			<DropdownPicker.Trigger as={Button} variant="secondary">
				{language()}
			</DropdownPicker.Trigger>
			<DropdownPicker.Content
				title="Choose a language"
				options={languages}
				value={language()}
				onChange={setLanguage}
			>
				<DropdownPicker.Search placeholder="Search languages…" />
				<DropdownPicker.Listbox />
				<DropdownPicker.Empty>No languages found. Try another name.</DropdownPicker.Empty>
			</DropdownPicker.Content>
		</DropdownPicker.Root>
	);
}
