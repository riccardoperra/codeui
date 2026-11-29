import { Switch } from "@codeui/solid";
export default function Demo() {
	return (
		<Switch
			label="Show line numbers"
			description="Include line numbers in exported snippets."
			defaultChecked
		/>
	);
}
