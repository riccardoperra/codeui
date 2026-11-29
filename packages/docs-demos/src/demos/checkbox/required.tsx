import { Checkbox } from "@codeui/solid";
export default function Demo() {
	return (
		<Checkbox
			label="Show line numbers"
			description="Include line numbers in the export."
			required
			defaultChecked
		/>
	);
}
