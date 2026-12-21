import { ColorSwatchPicker } from "@codeui/solid/color-swatch-picker";
import { parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return (
		<ColorSwatchPicker
			aria-label="Background color"
			layout="stack"
			defaultValue={parseColor("#0076cf")}
		>
			<ColorSwatchPicker.Item value="#0076cf" colorName="Blue" />
			<ColorSwatchPicker.Item value="#944dc4" colorName="Purple" />
			<ColorSwatchPicker.Item value="#ed8b2c" colorName="Orange" />
		</ColorSwatchPicker>
	);
}
