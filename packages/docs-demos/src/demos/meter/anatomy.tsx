import { Meter } from "@codeui/solid/meter";

export default function Demo() {
	return (
		<Meter
			label="Bed"
			value={52}
			maxValue={110}
			target={60}
			valueText="52 °C"
			description="Heating to 60 °C"
			style={{ width: "min(100%, 20rem)" }}
		/>
	);
}
