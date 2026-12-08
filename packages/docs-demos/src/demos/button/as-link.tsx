import { Stack, Button } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Button as="a" href="https://codeimage.dev" variant="secondary">
				Open CodeImage
			</Button>
		</Stack>
	);
}
