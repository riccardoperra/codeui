import { Tracker, type TrackerItem } from "@codeui/solid/tracker";

const names = { ok: "operational", warning: "slow", failed: "outage", none: "no data" };
const days: TrackerItem[] = Array.from({ length: 45 }, (_, index) => {
	const state =
		index < 3
			? "none"
			: index === 12
				? "failed"
				: [13, 31].includes(index)
					? "warning"
					: "ok";
	return {
		state,
		label: `${index === 44 ? "Yesterday" : `${45 - index} days ago`}: ${names[state]}`,
	};
});

export default function Demo() {
	return <Tracker label="API" summary="99.2% uptime" items={days} />;
}
