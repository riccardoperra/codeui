import { Button } from "@codeui/solid";

export default function Demo() {
	return (
		<div style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--cui-space-3)", "align-items": "center" }}>
			<Button variant="secondary" loading>Copy snippet</Button>
		</div>
	);
}
