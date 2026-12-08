import { Stack, Button } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Button variant="secondary" disabled>
				Copy snippet
			</Button>
		</Stack>
	);
}
