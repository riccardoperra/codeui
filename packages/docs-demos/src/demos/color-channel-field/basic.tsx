import { ColorChannelField } from "@codeui/solid/color-channel-field";
import { parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return (
		<ColorChannelField
			channel="hue"
			colorSpace="hsl"
			defaultValue={parseColor("hsl(205, 75%, 50%)")}
		/>
	);
}
