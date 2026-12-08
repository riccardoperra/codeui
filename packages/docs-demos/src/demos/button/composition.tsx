import { Stack, Button, Link } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Button variant="primary">Export PNG</Button>
			<Button variant="secondary">Copy snippet</Button>
			<Link href="https://codeimage.dev" variant="underline">
				Open CodeImage
			</Link>
		</Stack>
	);
}
