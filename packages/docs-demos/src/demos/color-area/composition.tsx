import { ColorArea } from "@codeui/solid/color-area";
import { parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return (
		<ColorArea
			defaultValue={parseColor("hsl(205, 75%, 50%)")}
			colorSpace="hsb"
			xChannel="saturation"
			yChannel="brightness"
		/>
	);
}
