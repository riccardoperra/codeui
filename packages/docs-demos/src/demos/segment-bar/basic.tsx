import { SegmentBar } from "@codeui/solid/segment-bar";

export default function Demo() {
	return (
		<SegmentBar
			label="Storage"
			total={256}
			format={value => `${value} GB`}
			items={[
				{ label: "Photos", value: 84 },
				{ label: "Apps", value: 52 },
				{ label: "System", value: 31 },
			]}
		/>
	);
}
