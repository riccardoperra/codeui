import { Statistic, StatisticGroup } from "@codeui/solid/statistic";
import { createSignal, For } from "solid-js";

const metrics = [
	{ label: "Revenue", value: "$48,200", trend: 0.124 },
	{ label: "Orders", value: "1,204", trend: 0.031 },
	{ label: "Refunds", value: "18", trend: -0.22 },
];

export default function Demo() {
	const [metric, setMetric] = createSignal("Revenue");
	return (
		<StatisticGroup label="Metric">
			<For each={metrics}>
				{item => (
					<Statistic
						label={item.label}
						value={item.value}
						trend={{ value: item.trend }}
						selected={metric() === item.label}
						onSelect={() => setMetric(item.label)}
					/>
				)}
			</For>
		</StatisticGroup>
	);
}
