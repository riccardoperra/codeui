import { Statistic } from "@codeui/solid/statistic";

export default function Demo() {
	return (
		<Statistic
			label="Exports"
			value={1284}
			trend={{ value: 0.124, comparison: "since last week" }}
		/>
	);
}
