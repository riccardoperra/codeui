import { For } from "solid-js";
import {
	Stack,
	HoverCard,
	HoverCardContent,
	HoverCardGroup,
	HoverCardTrigger,
	Link,
	Text,
} from "@codeui/solid";

const columns = [
	{ name: "Files", items: ["fetch-retry.ts", "hover-card.tsx", "tokens.css"] },
	{ name: "People", items: ["Ada Lovelace", "Grace Hopper", "Alan Turing"] },
];

export default function HoverCardGroups() {
	return (
		<Stack direction="row" gap="8">
			<For each={columns}>
				{column => (
					<HoverCardGroup>
						<Stack gap="2" align="start">
							<Text weight="semibold">{column.name}</Text>
							<For each={column.items}>
								{item => (
									<HoverCard>
										<HoverCardTrigger as={Link} href={`#${item}`}>
											{item}
										</HoverCardTrigger>
										<HoverCardContent>
											<Text>
												{item}, from the {column.name.toLowerCase()} group.
											</Text>
										</HoverCardContent>
									</HoverCard>
								)}
							</For>
						</Stack>
					</HoverCardGroup>
				)}
			</For>
		</Stack>
	);
}
