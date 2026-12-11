import { IconButton, Stack, Tooltip } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			{(["xs", "sm", "md", "lg"] as const).map(size => {
				const label = `Copy snippet (${size})`;
				return (
					<Tooltip content={label}>
						<IconButton variant="secondary" size={size} aria-label={label}>
							<svg
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								aria-hidden="true"
							>
								<rect x="8" y="8" width="12" height="12" rx="2" />
								<path d="M16 8V4H4v12h4" />
							</svg>
						</IconButton>
					</Tooltip>
				);
			})}
		</Stack>
	);
}
