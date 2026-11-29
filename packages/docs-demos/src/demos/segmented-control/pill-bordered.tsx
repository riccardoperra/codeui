import { SegmentedControl, SegmentedControlItem } from "@codeui/solid";
export default function Demo() {
	return (
		<div style={{ width: "100%", "min-height": "var(--cui-space-32)" }}>
			<SegmentedControl
				aria-label="Editor theme"
				defaultValue="dark"
				pill
				variant="bordered"
			>
				<SegmentedControlItem value="light">Light</SegmentedControlItem>
				<SegmentedControlItem value="dark">Dark</SegmentedControlItem>
				<SegmentedControlItem value="system" disabled>
					System
				</SegmentedControlItem>
			</SegmentedControl>
		</div>
	);
}
