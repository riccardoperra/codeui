import { Separator } from "@codeui/solid/separator";
import { Button, Stack } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="column" gap="2">
			<Button>Undo</Button>
			<Separator />
			<Button>Export</Button>
		</Stack>
	);
}
