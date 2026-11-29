import { Alert, Stack } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack gap="3">
			<div>
				<Alert fluid={false}>Unsaved snippet</Alert>
			</div>
			<Alert fluid>Unsaved snippet</Alert>
		</Stack>
	);
}
