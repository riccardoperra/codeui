import { ColorWheel } from "@codeui/solid/color-wheel";
import { parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return <ColorWheel defaultValue={parseColor("hsl(205, 75%, 50%)")} />;
}
