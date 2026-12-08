import { Stack, Link } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Link
				as="a"
				href="https://github.com/riccardoperra/codeui"
				target="_blank"
				rel="noopener noreferrer"
				variant="underline"
			>
				View source in a new tab
			</Link>
		</Stack>
	);
}
