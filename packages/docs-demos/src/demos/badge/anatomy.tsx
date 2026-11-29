import { Badge, icons } from "@codeui/solid";

export default function BadgeAnatomy() {
	return (
		<Badge tone="success" icon={<icons.CheckIcon />}>
			Exported
		</Badge>
	);
}
