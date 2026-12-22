import { Badge, icons, Statistic, StatisticGroup } from "@codeui/solid";

export default function Demo() {
	return (
		<StatisticGroup label="Render">
			<Statistic.Root>
				<Statistic.Icon>
					<icons.CheckIcon />
				</Statistic.Icon>
				<Statistic.Label>Render time</Statistic.Label>
				<Statistic.Action>
					<Badge tone="info">Live</Badge>
				</Statistic.Action>
				<Statistic.Value unit="ms">184</Statistic.Value>
				<Statistic.Trend value={-0.082} comparison="since last week" />
				<Statistic.Description>Median of 1,204 exports</Statistic.Description>
				<Statistic.Visual>
					<svg viewBox="0 0 120 24" width="120" height="24" aria-hidden="true">
						<path
							d="M1 6 24 9 47 5 70 14 93 12 119 20"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						/>
					</svg>
				</Statistic.Visual>
			</Statistic.Root>
		</StatisticGroup>
	);
}
