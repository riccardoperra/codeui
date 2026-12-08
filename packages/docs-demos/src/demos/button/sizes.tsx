import { Stack, Button } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Button variant="secondary" size="xs">
				Copy snippet (xs)
			</Button>
			<Button variant="secondary" size="sm">
				Copy snippet (sm)
			</Button>
			<Button variant="secondary" size="md">
				Copy snippet (md)
			</Button>
			<Button variant="secondary" size="lg">
				Copy snippet (lg)
			</Button>
		</Stack>
	);
}
