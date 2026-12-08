import { Stack, Link } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Link href="https://codeimage.dev">Open CodeImage</Link>
			<Link href="https://codeimage.dev" variant="underline">
				Open CodeImage with hover underline
			</Link>
		</Stack>
	);
}
