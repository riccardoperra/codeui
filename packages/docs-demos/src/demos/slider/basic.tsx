import { Slider } from "@codeui/solid";
export default function Demo() {
	return (
		<Slider
			label="Background opacity"
			defaultValue={75}
			showValue
			getValueLabel={({ values }) => `${values[0]}%`}
			description="Adjust the exported background."
		/>
	);
}
