import { Tracker, type TrackerItem } from "@codeui/solid/tracker";

const failed = [7, 19];
const builds: TrackerItem[] = Array.from({ length: 24 }, (_, index) => ({
	state: failed.includes(index) ? "failed" : "ok",
	label: `Build ${418 + index}: ${failed.includes(index) ? "failed" : "passed"}`,
}));

export default function Demo() {
	return <Tracker label="Builds" summary="2 of 24 failed" items={builds} />;
}
