import { ColorField } from "@codeui/solid/color-field";

export default function Demo() {
	return (
		<ColorField defaultValue="#0076cf">
			<ColorField.Label>Export color</ColorField.Label>
			<ColorField.Input />
			<ColorField.Description>Enter a hex color such as #0076cf.</ColorField.Description>
		</ColorField>
	);
}
