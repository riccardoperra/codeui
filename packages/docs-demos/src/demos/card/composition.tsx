import { Button } from "@codeui/solid/button";
import { Card } from "@codeui/solid/card";

export default function Demo() {
	return (
		<Card
			title="Export settings"
			headerAction={<Button variant="tertiary">Edit</Button>}
			description="PNG export preset"
			footer={<Button>Export</Button>}
		>
			1440 × 900 pixels
		</Card>
	);
}
