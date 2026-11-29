import { SegmentedControl, SegmentedControlItem } from "@codeui/solid";
export default function Demo() {
	return (
		<div style={{ width: "100%", "min-height": "var(--cui-space-32)" }}>
			<SegmentedControl aria-label="Editor theme" defaultValue="dark">
				<SegmentedControlItem value="light">Light</SegmentedControlItem>
				<SegmentedControlItem value="dark">Dark</SegmentedControlItem>
				<SegmentedControlItem value="system">System</SegmentedControlItem>
			</SegmentedControl>
		</div>
	);
}
