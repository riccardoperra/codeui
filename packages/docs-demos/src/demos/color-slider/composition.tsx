import { ColorSlider } from "@codeui/solid/color-slider";
import { parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return (
		<ColorSlider
			channel="hue"
			colorSpace="hsl"
			defaultValue={parseColor("hsla(205, 75%, 50%, 0.5)")}
		/>
	);
}
