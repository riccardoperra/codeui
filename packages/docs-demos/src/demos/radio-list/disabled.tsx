import { RadioList, RadioListItem } from "@codeui/solid";
export default function Demo() {
	return (
		<RadioList label="Export format" disabled defaultValue="png">
			<RadioListItem value="png" label="PNG" />
			<RadioListItem value="svg" label="SVG" />
			<RadioListItem value="jpeg" label="JPEG" disabled />
		</RadioList>
	);
}
