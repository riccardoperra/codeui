import { Island, IslandContent, Stack, Text } from "@codeui/solid";

export default function IslandBasic() {
	return (
		<Island as="aside" aria-label="Workspace">
			<IslandContent>
				<Stack gap="3">
					<Text weight="semibold">Workspace</Text>
					<Island variant="inset">
						<IslandContent padding="3">
							<Text tone="muted">Changes save automatically.</Text>
						</IslandContent>
					</Island>
				</Stack>
			</IslandContent>
		</Island>
	);
}
