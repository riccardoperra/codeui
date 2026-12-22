import { Statistic, StatisticGroup } from "@codeui/solid/statistic";

export default function Demo() {
	return (
		<StatisticGroup label="Print" variant="plain" minItemWidth={96}>
			<Statistic size="sm" label="Time left" value="48m" />
			<Statistic size="sm" label="Layer" value="124 of 200" />
			<Statistic size="sm" label="Speed" value={100} unit="%" />
			<Statistic size="sm" label="Ends" value="10:06" />
		</StatisticGroup>
	);
}
