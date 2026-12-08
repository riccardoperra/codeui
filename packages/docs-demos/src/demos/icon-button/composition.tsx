import { Stack, IconButton, Tooltip, icons } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Tooltip content="Previous snippet">
				<IconButton variant="secondary" aria-label="Previous snippet">
					<icons.PreviousIcon aria-hidden="true" />
				</IconButton>
			</Tooltip>
			<Tooltip content="Next snippet">
				<IconButton variant="secondary" aria-label="Next snippet">
					<icons.NextIcon aria-hidden="true" />
				</IconButton>
			</Tooltip>
		</Stack>
	);
}
