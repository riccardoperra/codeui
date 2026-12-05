import { ColorSwatch } from "@codeui/solid/color-swatch";
import { parseColor } from "@codeui/solid/color-picker";

export default function Demo() {
	return (
		<div style={{ display: "flex", "align-items": "center", gap: "var(--cui-space-2)" }}>
			<ColorSwatch value={parseColor("#0076cf")} aria-hidden="true" />
			<span>Workspace blue · #0076cf</span>
		</div>
	);
}
