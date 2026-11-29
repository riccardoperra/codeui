import { Badge, Stack } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="2">
			<Badge variant="soft">Draft</Badge>
			<Badge variant="outline">Draft</Badge>
		</Stack>
	);
}
