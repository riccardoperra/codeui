import { Separator } from "@codeui/solid/separator";
import { Button, Stack } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="2">
			<Button>Undo</Button>
			<Separator orientation="vertical" />
			<Button>Export</Button>
		</Stack>
	);
}
