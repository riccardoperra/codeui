import { ToggleGroup } from "@codeui/solid/toggle-group";

export default function Demo() {
	return (
		<ToggleGroup defaultValue="notes" aria-label="Active layer">
			<ToggleGroup.Item value="notes">Notes</ToggleGroup.Item>
			<ToggleGroup.Item value="guides">Guides</ToggleGroup.Item>
		</ToggleGroup>
	);
}
