import { Statistic } from "@codeui/solid/statistic";

export default function Demo() {
	return (
		<Statistic
			label="Exports"
			description="This week compared with last week"
			trend={{ value: -0.12 }}
			value={128}
		/>
	);
}
