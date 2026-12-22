import { Meter } from "@codeui/solid/meter";

export default function Demo() {
	return (
		<Meter
			label="Storage used"
			value={64}
			showValue
			style={{ width: "min(100%, 20rem)" }}
		/>
	);
}
