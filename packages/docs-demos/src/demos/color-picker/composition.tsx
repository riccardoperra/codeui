import { ColorPicker, parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return (
		<ColorPicker
			label="Theme accent"
			description="Applied to selected controls."
			defaultFormat="hsl"
			defaultValue={parseColor("hsl(205, 75%, 50%)")}
			name="color"
		/>
	);
}
