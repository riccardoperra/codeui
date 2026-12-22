import { Meter } from "@codeui/solid/meter";

export default function Demo() {
	return (
		<Meter
			label="Sales goal"
			value={82_000}
			maxValue={120_000}
			target={100_000}
			valueText="$82,000"
			description="The goal is $100,000"
			style={{ width: "min(100%, 20rem)" }}
		/>
	);
}
