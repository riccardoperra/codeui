import { ColorSwatch } from "@codeui/solid/color-swatch";
import { parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return <ColorSwatch value={parseColor("#0076cf")} colorName="Inkstone blue" />;
}
