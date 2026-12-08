import { Stack, IconButton, Tooltip } from "@codeui/solid";

export default function Demo() {
	return (
		<Stack direction="row" gap="3" align="center" wrap>
			<Tooltip content="Copy snippet (primary)">
				<IconButton variant="primary" ghost aria-label="Copy snippet (primary)">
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
			<Tooltip content="Copy snippet (secondary)">
				<IconButton variant="secondary" ghost aria-label="Copy snippet (secondary)">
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
			<Tooltip content="Copy snippet (tertiary)">
				<IconButton variant="tertiary" ghost aria-label="Copy snippet (tertiary)">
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
			<Tooltip content="Copy snippet (caution)">
				<IconButton variant="caution" ghost aria-label="Copy snippet (caution)">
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
			<Tooltip content="Copy snippet (negative)">
				<IconButton variant="negative" ghost aria-label="Copy snippet (negative)">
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
		</Stack>
	);
}
