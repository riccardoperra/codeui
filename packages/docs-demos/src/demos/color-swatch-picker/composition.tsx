import { ColorSwatchPicker } from "@codeui/solid/color-swatch-picker";
import { parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return (
		<ColorSwatchPicker
			aria-label="Export background"
			defaultValue={parseColor("#0076cf")}
		>
			<ColorSwatchPicker.Item value="#0076cf" colorName="Workspace blue" />
			<ColorSwatchPicker.Item value="#944dc4" colorName="Studio purple" />
			<ColorSwatchPicker.Item value="#ed8b2c" colorName="Highlight orange" />
		</ColorSwatchPicker>
	);
}
