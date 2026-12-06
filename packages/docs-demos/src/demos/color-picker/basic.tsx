import { ColorPicker, parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return (
		<ColorPicker
			label="Export color"
			defaultValue={parseColor("hsl(205, 75%, 50%)")}
			name="color"
		/>
	);
}
