import { Meter } from "@codeui/solid/meter";

export default function Demo() {
	return (
		<Meter
			label="Seats"
			value={47}
			maxValue={50}
			warnAt={45}
			valueText="47 of 50"
			description="Renews on January 4"
			style={{ width: "min(100%, 20rem)" }}
		/>
	);
}
