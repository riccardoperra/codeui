import { ToggleGroup } from "@codeui/solid/toggle-group";

export default function Demo() {
	return (
		<ToggleGroup multiple aria-label="Visible layers">
			<ToggleGroup.Item value="notes">Notes</ToggleGroup.Item>
			<ToggleGroup.Item value="guides">Guides</ToggleGroup.Item>
		</ToggleGroup>
	);
}
