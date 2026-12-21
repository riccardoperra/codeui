import { createSignal } from "solid-js";
import { Button, DropdownPicker } from "@codeui/solid";

export default function DropdownPickerAnatomy() {
	const [mount, setMount] = createSignal<HTMLElement>();
	const languages = ["English", "French", "German"];
	return (
		<div>
			<DropdownPicker.Root open>
				<DropdownPicker.Trigger as={Button} variant="secondary">
					English
				</DropdownPicker.Trigger>
				<DropdownPicker.Content
					mount={mount()}
					title="Choose a language"
					options={languages}
					value={languages[0]}
					onChange={() => {}}
				>
					<DropdownPicker.Search placeholder="Search languages…" />
					<DropdownPicker.Listbox />
					<DropdownPicker.Footer>Enter to select</DropdownPicker.Footer>
				</DropdownPicker.Content>
			</DropdownPicker.Root>
			<div ref={setMount} />
		</div>
	);
}
