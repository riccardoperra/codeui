import { Stack, IconButton, icons, Tooltip } from "@codeui/solid";

export default function TooltipIconButton() {
	return (
		<Stack direction="row" gap="1">
			<Tooltip content="Previous snippet" variant="secondary">
				<IconButton variant="secondary" aria-label="Previous snippet">
					<icons.PreviousIcon />
				</IconButton>
			</Tooltip>
			<Tooltip content="Next snippet" variant="secondary">
				<IconButton variant="secondary" aria-label="Next snippet">
					<icons.NextIcon />
				</IconButton>
			</Tooltip>
		</Stack>
	);
}
