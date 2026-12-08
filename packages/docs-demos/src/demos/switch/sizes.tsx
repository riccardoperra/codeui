import { Stack, Switch } from "@codeui/solid";
export default function Demo() {
	return (
		<Stack gap="4">
			<Switch size="sm" label="Line numbers (sm)" defaultChecked />
			<Switch size="md" label="Line numbers (md)" defaultChecked />
		</Stack>
	);
}
