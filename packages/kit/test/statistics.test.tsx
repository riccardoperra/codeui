import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { userEvent } from "vitest/browser";
import {
	BarList,
	DataList,
	Meter,
	SegmentBar,
	Statistic,
	StatisticGroup,
	Tracker,
	type TrackerItem,
} from "../src";

beforeEach(() => {
	document.documentElement.dataset.cuiTheme = "dark";
});
afterEach(() => {
	cleanup();
	delete document.documentElement.dataset.cuiTheme;
	delete document.documentElement.dataset.cuiInput;
});
const part = (name: string, from: ParentNode = document) =>
	from.querySelector<HTMLElement>(`[data-cui="${name}"]`)!;
const width = (element: Element) => element.getBoundingClientRect().width;

describe("Statistic", () => {
	it("formats a number, and renders any other value as is", () => {
		render(() => (
			<>
				<Statistic label="Exports" value={1284} unit="files" />
				<Statistic label="Elapsed" value={<b>1h 18m</b>} />
				<Statistic label="Failures" value={0} />
			</>
		));
		const [exports, elapsed, failures] = document.querySelectorAll(
			'[data-cui="statistic-value"]',
		);
		expect(exports).toHaveTextContent("1,284files");
		expect(elapsed!.querySelector("b")).toHaveTextContent("1h 18m");
		expect(failures).toHaveTextContent("0");
		expect(screen.getByRole("group", { name: "Exports" })).toBeInTheDocument();
	});

	it("shows and reads the change, its direction and the comparison", () => {
		render(() => (
			<Statistic
				label="Revenue"
				value={10}
				trend={{ value: -0.124, comparison: "since May" }}
			/>
		));
		const trend = part("statistic-trend");
		expect(trend.querySelector('[aria-hidden="true"]')).toHaveTextContent("12.4%");
		expect(trend.querySelector("svg")).toBeInTheDocument();
		expect(trend).toHaveTextContent("decreased by 12.4%since May");
		expect(trend).toHaveAttribute("data-tone", "neutral");
	});

	it("draws no arrow for a change that rounds to zero or has no comparison", () => {
		const [value, setValue] = createSignal<number | null>(-0.0001);
		render(() => <Statistic label="Churn" value={3} trend={{ value: value() }} />);
		const trend = part("statistic-trend");
		expect(trend.textContent).toBe("No change");
		expect(trend.querySelector("svg")).toBeNull();
		flush(() => setValue(null));
		expect(trend.textContent).toBe("Nothing to compare");
		flush(() => setValue(0.5));
		expect(trend).toHaveTextContent("increased by 50%");
	});

	it("keeps custom trend content decorative", () => {
		render(() => (
			<Statistic.Root>
				<Statistic.Trend value={0.1}>▲ ten</Statistic.Trend>
			</Statistic.Root>
		));
		expect(screen.getByText("▲ ten")).toHaveAttribute("aria-hidden", "true");
		expect(part("statistic-trend")).toHaveTextContent("increased by 10%");
	});

	it("adds an icon to the danger tone, so colour is not the only signal", () => {
		render(() => (
			<>
				<Statistic value={1} trend={{ value: 0.1 }} />
				<Statistic value={1} trend={{ value: 0.1, tone: "danger" }} />
			</>
		));
		const [neutral, danger] = document.querySelectorAll('[data-cui="statistic-trend"]');
		expect(neutral!.querySelectorAll("svg")).toHaveLength(1);
		expect(danger!.querySelectorAll("svg")).toHaveLength(2);
	});

	it("becomes a button that reads its value and reports a choice", async () => {
		const [metric, setMetric] = createSignal("Revenue");
		render(() => (
			<StatisticGroup label="Metric">
				<Statistic
					label="Revenue"
					value="$10"
					selected={metric() === "Revenue"}
					onSelect={() => setMetric("Revenue")}
				/>
				<Statistic
					label="Orders"
					value="4"
					trend={{ value: 0.5 }}
					description="This week"
					selected={metric() === "Orders"}
					onSelect={() => setMetric("Orders")}
				/>
			</StatisticGroup>
		));
		const orders = screen.getByRole("button", {
			name: /Orders.*4.*increased by 50%.*This week/,
		});
		expect(orders).toHaveAttribute("aria-pressed", "false");
		expect(orders.querySelector("div")).toBeNull();
		orders.focus();
		await userEvent.keyboard("{Enter}");
		expect(orders).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByRole("button", { name: /Revenue/ })).toHaveAttribute(
			"aria-pressed",
			"false",
		);
		expect(screen.getByRole("group", { name: "Metric" })).toContainElement(orders);
	});

	it("wraps a group by the width of its items and fills only tiles", () => {
		render(() => (
			<div style={{ width: "400px" }}>
				<StatisticGroup label="Tiles">
					<Statistic label="A" value={1} />
					<Statistic label="B" value={2} />
				</StatisticGroup>
				<StatisticGroup label="Plain" variant="plain" minItemWidth={300}>
					<Statistic label="C" value={1} />
					<Statistic label="D" value={2} />
				</StatisticGroup>
			</div>
		));
		const box = (name: string) => screen.getByRole("group", { name });
		expect(box("A").offsetTop).toBe(box("B").offsetTop);
		expect(box("D").offsetTop).toBeGreaterThan(box("C").offsetTop);
		expect(getComputedStyle(box("A")).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
		expect(getComputedStyle(box("C")).backgroundColor).toBe("rgba(0, 0, 0, 0)");
	});
});

describe("Meter", () => {
	it("shows and announces its own value text and description", () => {
		render(() => (
			<Meter
				label="Seats"
				value={3}
				maxValue={50}
				valueText="3 of 50"
				description="Free plan"
			/>
		));
		const meter = screen.getByRole("meter", { name: "Seats" });
		expect(meter).toHaveAttribute("aria-valuetext", "3 of 50");
		expect(meter).toHaveAccessibleDescription("Free plan");
		expect(part("meter-value-label")).toHaveTextContent("3 of 50");
	});

	it("warns with an icon and with words from the limit on", () => {
		const [value, setValue] = createSignal(89);
		render(() => <Meter label="Limit" value={value()} warnAt={90} showValue />);
		const meter = screen.getByRole("meter", { name: "Limit" });
		expect(meter).toHaveAttribute("aria-valuetext", "89%");
		expect(meter.querySelector("svg")).toBeNull();
		flush(() => setValue(90));
		expect(meter).toHaveAttribute("aria-valuetext", "Near the limit: 90%");
		expect(part("meter-value-label").textContent).toBe("90%");
		expect(meter.querySelector("svg")).toBeInTheDocument();
		expect(part("meter-fill")).toHaveAttribute("data-warning");
	});

	it("puts the target on the scale of the meter", () => {
		render(() => (
			<Meter aria-label="Bed" value={20} minValue={10} maxValue={110} target={60} />
		));
		const track = part("meter-track").getBoundingClientRect();
		const target = part("meter-target").getBoundingClientRect();
		expect(target.left + target.width / 2 - track.left).toBeCloseTo(track.width / 2, 0);
	});
});

describe("SegmentBar", () => {
	const items = [
		{ label: "Photos", value: 50 },
		{ label: "Empty", value: 0 },
		{ label: "Apps", value: 25, color: "rgb(1, 2, 3)" },
	];

	it("leaves the rest of the total empty and skips empty parts", () => {
		render(() => <SegmentBar label="Storage" items={items} total={100} />);
		const bar = part("segment-bar-bar");
		const segments = [...bar.children];
		expect(segments).toHaveLength(2);
		expect(width(segments[0]!) / width(bar)).toBeCloseTo(0.5, 1);
		expect(getComputedStyle(segments[1]!).backgroundColor).toBe("rgb(1, 2, 3)");
	});

	it("says each value once, in the legend or in the name of the bar", () => {
		const [legend, setLegend] = createSignal<"values" | "names" | "none">("values");
		render(() => (
			<SegmentBar
				label="Storage"
				items={items}
				legend={legend()}
				format={value => `${value} GB`}
			/>
		));
		expect(screen.queryByRole("img")).toBeNull();
		expect(screen.getByRole("list", { name: "Storage" })).toHaveTextContent(
			"Photos50 GBEmpty0 GBApps25 GB",
		);
		const name = "Storage: Photos 50 GB, Empty 0 GB, Apps 25 GB";
		flush(() => setLegend("names"));
		expect(screen.getByRole("img", { name })).toBeInTheDocument();
		expect(screen.queryByRole("list")).toBeNull();
		flush(() => setLegend("none"));
		expect(screen.getByRole("img", { name })).toBeInTheDocument();
		expect(part("segment-bar-legend")).toBeNull();
	});
});

describe("BarList", () => {
	it("sizes bars against the largest item and links the whole row", () => {
		render(() => (
			<div style={{ width: "300px" }}>
				<BarList
					label="Pages"
					items={[
						{ label: "/a", value: 200, href: "#a" },
						{ label: `/${"long".repeat(40)}`, value: 50 },
					]}
				/>
			</div>
		));
		const [first, second] = screen.getAllByRole("listitem");
		expect(width(part("bar-list-bar", first))).toBeCloseTo(width(first!), 0);
		expect(width(part("bar-list-bar", second)) / width(second!)).toBeCloseTo(0.25, 1);
		expect(width(second!)).toBe(300);
		const box = first!.getBoundingClientRect();
		expect(document.elementFromPoint(box.right - 60, box.top + box.height / 2)).toBe(
			screen.getByRole("link", { name: "/a" }),
		);
	});

	it("draws no bar when every value is zero", () => {
		render(() => <BarList label="Pages" items={[{ label: "/a", value: 0 }]} />);
		expect(width(part("bar-list-bar"))).toBe(0);
	});
});

describe("Tracker", () => {
	const items: TrackerItem[] = [
		{ state: "ok", label: "Monday: fine" },
		{ state: "failed", label: "Tuesday: outage" },
		{ state: "warning", label: "Wednesday: slow" },
	];

	it("reads marks with the arrow keys and returns to the summary", async () => {
		render(() => <Tracker label="API" summary="1 outage" items={items} />);
		const marks = screen.getByRole("slider", { name: "API" });
		expect(marks).toHaveAttribute("aria-valuetext", "1 outage");
		marks.focus();
		await userEvent.keyboard("{ArrowLeft}");
		expect(marks).toHaveAttribute("aria-valuetext", "Wednesday: slow");
		await userEvent.keyboard("{ArrowLeft}");
		expect(part("tracker-readout")).toHaveTextContent("Tuesday: outage");
		expect(marks).toHaveAttribute("aria-valuenow", "2");
		await userEvent.keyboard("{Home}{ArrowLeft}");
		expect(marks).toHaveAttribute("aria-valuenow", "1");
		await userEvent.keyboard("{Escape}");
		expect(part("tracker-readout")).toHaveTextContent("1 outage");
	});

	it("reads the mark under the pointer, and keeps a tapped one", () => {
		render(() => <Tracker label="API" summary="1 outage" items={items} />);
		const marks = screen.getByRole("slider");
		const box = marks.getBoundingClientRect();
		const at = { clientX: box.left + box.width / 2 };
		fireEvent.pointerMove(marks, { ...at, pointerType: "mouse" });
		expect(part("tracker-readout")).toHaveTextContent("Tuesday: outage");
		fireEvent.pointerLeave(marks, { pointerType: "mouse" });
		expect(part("tracker-readout")).toHaveTextContent("1 outage");
		fireEvent.pointerDown(marks, { ...at, pointerType: "touch" });
		fireEvent.pointerLeave(marks, { pointerType: "touch" });
		expect(part("tracker-readout")).toHaveTextContent("Tuesday: outage");
	});

	it("gives each state its own height", () => {
		render(() => <Tracker label="API" summary="1 outage" items={items} />);
		const heights = [...document.querySelectorAll('[data-cui="tracker-mark"]')].map(
			mark => mark.getBoundingClientRect().height,
		);
		expect(new Set(heights).size).toBe(3);
	});

	it("survives an empty and a shrinking list", async () => {
		const [list, setList] = createSignal(items);
		render(() => <Tracker label="API" summary="No checks" items={list()} />);
		screen.getByRole("slider").focus();
		await userEvent.keyboard("{End}");
		flush(() => setList(items.slice(0, 1)));
		expect(part("tracker-readout")).toHaveTextContent("No checks");
		flush(() => setList([]));
		expect(screen.queryByRole("slider")).toBeNull();
	});
});

it("pairs each DataList label with its value", () => {
	render(() => (
		<DataList layout="columns">
			<DataList.Item label="Region">Frankfurt</DataList.Item>
		</DataList>
	));
	expect(screen.getByRole("term")).toHaveTextContent("Region");
	expect(screen.getByRole("definition")).toHaveTextContent("Frankfurt");
	expect(part("data-list")).toHaveAttribute("data-layout", "columns");
});
