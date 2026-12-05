import { Button } from "@codeui/solid/button";
import { Card } from "@codeui/solid/card";

export default function Demo() {
	return (
		<Card
			title="Workspace"
			description="Shared project settings"
			footer={<Button>Open settings</Button>}
		>
			Any change applies to the whole workspace.
		</Card>
	);
}
