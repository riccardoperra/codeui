import { Statistic } from "@codeui/solid/statistic";

export default function Demo() {
	return (
		<Statistic
			label="Failed exports"
			value={2.8}
			unit="%"
			trend={{
				value: 1.9,
				formatOptions: { maximumFractionDigits: 1 },
				tone: "danger",
				comparison: "points since yesterday",
			}}
			description="Most failures come from one font"
		/>
	);
}
