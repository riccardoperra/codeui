import { Stack, Button } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Button variant="primary" ghost>
				Copy snippet (primary)
			</Button>
			<Button variant="secondary" ghost>
				Copy snippet (secondary)
			</Button>
			<Button variant="tertiary" ghost>
				Copy snippet (tertiary)
			</Button>
			<Button variant="caution" ghost>
				Copy snippet (caution)
			</Button>
			<Button variant="negative" ghost>
				Copy snippet (negative)
			</Button>
		</Stack>
	);
}
