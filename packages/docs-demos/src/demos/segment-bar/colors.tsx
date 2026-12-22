import { SegmentBar } from "@codeui/solid/segment-bar";

export default function Demo() {
	return (
		<SegmentBar
			label="Languages"
			legend="names"
			format={value => `${value}%`}
			items={[
				{ label: "TypeScript", value: 61, color: "#3178c6" },
				{ label: "CSS", value: 27, color: "#8661c5" },
				{ label: "Other", value: 12 },
			]}
		/>
	);
}
