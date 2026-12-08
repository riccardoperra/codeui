import { Stack, Button } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Button variant="primary">Export PNG</Button>
			<Button variant="secondary">Copy snippet</Button>
			<Button variant="tertiary">Share snippet</Button>
			<Button variant="caution">Overwrite export</Button>
			<Button variant="negative">Delete snippet</Button>
		</Stack>
	);
}
