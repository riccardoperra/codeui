import { renderToString } from "@solidjs/web";
import {
	BarList,
	DataList,
	Meter,
	SegmentBar,
	Statistic,
	StatisticGroup,
	Tracker,
} from "../src";

it("renders figures and data displays on the server", () => {
	const html = renderToString(() => (
		<>
			<StatisticGroup label="Metric">
				<Statistic
					label="Orders"
					value={1204}
					trend={{ value: 0.031 }}
					onSelect={() => {}}
				/>
			</StatisticGroup>
			<Meter label="Seats" value={47} maxValue={50} warnAt={45} valueText="47 of 50" />
			<SegmentBar label="Storage" items={[{ label: "Photos", value: 84 }]} />
			<BarList label="Pages" items={[{ label: "/docs", value: 4, href: "/docs" }]} />
			<Tracker label="API" summary="All good" items={[{ state: "ok", label: "Today" }]} />
			<DataList>
				<DataList.Item label="Region">Frankfurt</DataList.Item>
			</DataList>
		</>
	));
	for (const text of [
		'aria-pressed="false"',
		"1,204",
		"increased by 3.1%",
		'aria-valuetext="Near the limit: 47 of 50"',
		"Photos",
		'href="/docs"',
		'aria-valuetext="All good"',
		"Frankfurt",
	])
		expect(html).toContain(text);
});
