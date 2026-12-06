import { Meter } from "@codeui/solid/meter";

export default function Demo() {
	return (
		<Meter
			label="Storage used"
			value={64}
			maxValue={128}
			showValue
			getValueLabel={({ value }) => `${value} of 128 GB used`}
		/>
	);
}
