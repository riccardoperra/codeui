import { Slider } from "@codeui/solid";
export default function Demo() {
	return (
		<Slider
			label="Background opacity"
			defaultValue={75}
			showValue
			description="Adjust the exported background."
		/>
	);
}
