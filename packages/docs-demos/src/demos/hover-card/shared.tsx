import { For } from "solid-js";
import {
	Stack,
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
	Link,
	Text,
} from "@codeui/solid";

const threads = [
	{
		id: "fix-flaky",
		title: "Fix flaky hydration test",
		detail: "Codex · 2 hours ago · 3 subagents",
	},
	{ id: "port-popover", title: "Port Popover to Solid 2", detail: "Claude · yesterday" },
	{
		id: "docs-demos",
		title: "Update the docs demos",
		detail:
			"Codex · 3 days ago · waiting for review. Checks every story in dark and light.",
	},
];

export default function HoverCardShared() {
	return (
		<Stack gap="2" align="start">
			<For each={threads}>
				{thread => (
					<HoverCard>
						<HoverCardTrigger as={Link} href={`#${thread.id}`}>
							{thread.title}
						</HoverCardTrigger>
						<HoverCardContent>
							<Text weight="semibold">{thread.title}</Text>
							<Text tone="muted">{thread.detail}</Text>
						</HoverCardContent>
					</HoverCard>
				)}
			</For>
		</Stack>
	);
}
